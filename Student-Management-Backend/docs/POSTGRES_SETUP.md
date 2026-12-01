# PostgreSQL setup

1. Install PostgreSQL 14+ (https://www.postgresql.org/download/ or `brew install postgresql@16`).
2. Create the database (the starter already used the name `userdb`):
   ```bash
   psql -U postgres -c "CREATE DATABASE userdb;"
   ```
   (on macOS with Homebrew: `psql postgres -c "CREATE DATABASE userdb;"`)
3. Put your own credentials in the backend `.env` file (copy `.env.example`). Nothing is hardcoded in the code.
4. Start the backend. **Flyway creates the tables automatically** (`users`, `student_profiles`, `point_transactions`,
   plus Flyway's own `flyway_schema_history`). Hibernate then only validates them (`ddl-auto=validate`).
5. If `userdb` still has the starter's old `user_info` table, nothing breaks: Flyway adopts the existing database and
   leaves `user_info` alone. For a clean demo you can drop and recreate the database instead.

Useful checks:
```bash
psql -U postgres -d userdb -c "SELECT id,name,email,role FROM users;"
psql -U postgres -d userdb -c "SELECT u.name, sp.total_points FROM student_profiles sp JOIN users u ON u.id=sp.user_id ORDER BY sp.total_points DESC, u.name, sp.id;"
psql -U postgres -d userdb -c "SELECT * FROM point_transactions ORDER BY id DESC LIMIT 5;"
```
The password column holds a BCrypt hash such as `$2a$10$...`, never plain text.
