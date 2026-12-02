import { Router } from "express";
import { query } from "../db/pool.js";
import { normalizeAddress } from "../utils.js";

export const teamRouter = Router();

/**
 * GET /api/team/:address
 * Returns direct referrals + a bounded downline tree for the tree/team view.
 */
teamRouter.get("/:address", async (req, res) => {
  const address = normalizeAddress(req.params.address);
  if (!address) return res.status(400).json({ error: "invalid address" });

  try {
    const tree = await buildTree(address, 10, true);
    const directs = await query(
      "SELECT wallet_address, referral_code, level, direct_count, team_count, has_invested, created_at FROM users WHERE referrer_address = $1 AND has_invested = TRUE ORDER BY created_at ASC",
      [address]
    );
    return res.json({
      root: address,
      directReferrals: directs.rows.map(mapMember),
      tree,
    });
  } catch (err) {
    console.error("team error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

/**
 * GET /api/team/:address/indirect
 * Full downline excluding direct members (depth 2+).
 */
teamRouter.get("/:address/indirect", async (req, res) => {
  const address = normalizeAddress(req.params.address);
  if (!address) return res.status(400).json({ error: "invalid address" });

  try {
    const { rows } = await query(
      `WITH RECURSIVE downline AS (
         SELECT wallet_address, has_invested, created_at, 1 AS depth
         FROM users WHERE referrer_address = $1
         UNION ALL
         SELECT u.wallet_address, u.has_invested, u.created_at, d.depth + 1
         FROM users u
         JOIN downline d ON u.referrer_address = d.wallet_address
         WHERE d.depth < 16
       )
       SELECT wallet_address, has_invested, created_at
       FROM downline
       WHERE depth >= 2 AND has_invested = TRUE
       ORDER BY created_at ASC`,
      [address]
    );
    return res.json({ members: rows.map(mapMemberFlat) });
  } catch (err) {
    console.error("indirect team error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

/**
 * GET /api/team/:address/global
 * Everyone who registered AFTER this user (by created_at), excluding the user themselves.
 * This covers all existing users too — the filter is applied from the beginning of time.
 */
teamRouter.get("/:address/global", async (req, res) => {
  const address = normalizeAddress(req.params.address);
  if (!address) return res.status(400).json({ error: "invalid address" });

  try {
    // Get this user's registration time.
    const me = await query(
      "SELECT created_at FROM users WHERE wallet_address = $1",
      [address]
    );
    if (!me.rows[0]) return res.status(404).json({ error: "user not found" });

    const myDate = me.rows[0].created_at;

    // Everyone who registered strictly after this user AND has an active plan.
    const { rows } = await query(
      `SELECT wallet_address, has_invested, created_at
       FROM users
       WHERE created_at > $1
         AND wallet_address != $2
         AND has_invested = TRUE
       ORDER BY created_at ASC`,
      [myDate, address]
    );

    return res.json({ members: rows.map(mapMemberFlat) });
  } catch (err) {
    console.error("global team error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

async function buildTree(address, depth, isRoot = false) {
  const node = { address, children: [], invested: false, level: 0 };
  // Enrich the node with its own status (skip for root — that's "You").
  if (!isRoot) {
    const self = await query(
      "SELECT has_invested, level FROM users WHERE wallet_address = $1",
      [address]
    );
    if (self.rows[0]) {
      node.invested = self.rows[0].has_invested;
      node.level = self.rows[0].level;
    }
  }
  if (depth <= 0) return node;
  const { rows } = await query(
    "SELECT wallet_address FROM users WHERE referrer_address = $1 ORDER BY created_at ASC",
    [address]
  );
  for (const row of rows) {
    node.children.push(await buildTree(row.wallet_address, depth - 1));
  }
  return node;
}

function mapMember(m) {
  return {
    walletAddress: m.wallet_address,
    referralCode: m.referral_code,
    level: m.level,
    directCount: m.direct_count,
    teamCount: m.team_count,
    hasInvested: m.has_invested,
    joinedAt: m.created_at,
  };
}

function mapMemberFlat(m) {
  return {
    walletAddress: m.wallet_address,
    hasInvested: m.has_invested,
    joinedAt: m.created_at,
  };
}
