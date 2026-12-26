import pool from "../config/db.js";

export async function createIdeasTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ideas (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(120) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(60) NOT NULL,
      skills TEXT[] NOT NULL DEFAULT '{}',
      member_count INTEGER NOT NULL DEFAULT 1 CHECK (member_count BETWEEN 1 AND 50),
      max_members INTEGER NOT NULL DEFAULT 5 CHECK (max_members BETWEEN 1 AND 50),
      commitment VARCHAR(20) NOT NULL DEFAULT 'Medium'
        CHECK (commitment IN ('Low', 'Medium', 'High')),
      match_score INTEGER NOT NULL DEFAULT 0 CHECK (match_score BETWEEN 0 AND 100),
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'completed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CHECK (member_count <= max_members)
    )
  `);
}

export async function seedIdeas() {
  const examples = [
    [
      "Smart Campus Portal",
      "Manage campus events, facilities and student activities.",
      "Web Development",
      ["Web Development", "React"],
      3,
      5,
      "High",
      92,
    ],
    [
      "Food Waste Reduction",
      "Connect surplus food with people who need it.",
      "Mobile App",
      ["Mobile App", "Flutter"],
      2,
      4,
      "Medium",
      84,
    ],
    [
      "AI Study Planner",
      "Smart study schedules that adapt to each student.",
      "Web Development",
      ["Web Development", "Python"],
      4,
      5,
      "Medium",
      81,
    ],
    [
      "Community Skill Exchange",
      "Help students teach and learn practical skills from one another.",
      "Web Development",
      ["Web Development", "Node.js"],
      2,
      6,
      "Low",
      78,
    ],
    [
      "Campus Green Map",
      "Map accessible, sustainable spaces and services around campus.",
      "Mobile App",
      ["Mobile App", "React Native"],
      3,
      5,
      "Medium",
      76,
    ],
    [
      "Student Research Hub",
      "Give student researchers one place to share work and collaborate.",
      "Web Development",
      ["Python", "Django"],
      1,
      4,
      "High",
      73,
    ],
  ];

  for (const [title, description, category, skills, memberCount, maxMembers, commitment, matchScore] of examples) {
    await pool.query(
      `INSERT INTO ideas
        (title, description, category, skills, member_count, max_members, commitment, match_score)
       SELECT $1, $2, $3, $4, $5, $6, $7, $8
       WHERE NOT EXISTS (
         SELECT 1 FROM ideas WHERE LOWER(title) = LOWER($1::varchar)
       )`,
      [title, description, category, skills, memberCount, maxMembers, commitment, matchScore],
    );
  }
}

export async function findAll({ search, ownerId } = {}) {
  const conditions = ["status = 'active'"];
  const values = [];

  if (ownerId !== undefined) {
    values.push(ownerId);
    conditions.push(`owner_id = $${values.length}`);
  }

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    const searchParameter = `$${values.length}`;
    conditions.push(`(
      LOWER(title) LIKE ${searchParameter}
      OR LOWER(description) LIKE ${searchParameter}
      OR LOWER(category) LIKE ${searchParameter}
      OR EXISTS (
        SELECT 1 FROM unnest(skills) AS skill
        WHERE LOWER(skill) LIKE ${searchParameter}
      )
    )`);
  }

  const result = await pool.query(
    `SELECT id, owner_id, title, description, category, skills, member_count,
            max_members, commitment, match_score, status, created_at
     FROM ideas
     WHERE ${conditions.join(" AND ")}
     ORDER BY match_score DESC, created_at DESC, id DESC`,
    values,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT id, owner_id, title, description, category, skills, member_count,
            max_members, commitment, match_score, status, created_at
     FROM ideas WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function create({
  ownerId,
  title,
  description,
  category,
  skills,
  maxMembers,
  commitment,
}) {
  const result = await pool.query(
    `INSERT INTO ideas
      (owner_id, title, description, category, skills, max_members, commitment)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, owner_id, title, description, category, skills, member_count,
               max_members, commitment, match_score, status, created_at`,
    [ownerId, title, description, category, skills, maxMembers, commitment],
  );
  return result.rows[0];
}

export async function getDashboardStats(userId) {
  const result = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE owner_id = $1)::int AS project_count,
       COUNT(*) FILTER (WHERE owner_id = $1 AND status = 'active')::int AS active_project_count,
       COALESCE(SUM(GREATEST(member_count - 1, 0))
         FILTER (WHERE owner_id = $1), 0)::int AS team_member_count,
       (
         SELECT json_build_object('title', title, 'match_score', match_score)
         FROM ideas
         WHERE status = 'active'
         ORDER BY match_score DESC, created_at DESC, id DESC
         LIMIT 1
       ) AS best_match
     FROM ideas`,
    [userId],
  );

  const stats = result.rows[0];
  const xp = stats.project_count * 125;
  return {
    projectCount: stats.project_count,
    activeProjectCount: stats.active_project_count,
    teamMemberCount: stats.team_member_count,
    bestMatch: stats.best_match,
    xp,
    level: Math.max(1, Math.floor(xp / 100)),
  };
}

export async function update(id, { title, description, category, skills, maxMembers, commitment }) {
  const result = await pool.query(
    `UPDATE ideas
     SET title = $1, description = $2, category = $3, skills = $4,
         max_members = $5, commitment = $6
     WHERE id = $7
     RETURNING *`,
    [title, description, category, skills, maxMembers, commitment, id],
  );
  return result.rows[0];
}

export async function remove(id) {
  await pool.query("DELETE FROM ideas WHERE id = $1", [id]);
}
