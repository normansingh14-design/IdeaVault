import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createStudentsTable, seedStudents } from "../models/studentModel.js";
import { createPasswordResetOtpsTable } from "../models/passwordResetModel.js";
import { createIdeasTable, seedIdeas } from "../models/ideaModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPasswordResetOtpsTable();
  await createStudentsTable();
  await createIdeasTable();
  await seedStudents();
  await seedIdeas();
  await seedAdmin();
}
