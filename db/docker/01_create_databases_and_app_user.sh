#!/bin/bash
# Not executable on purpose: the MySQL image sources this file at first start.
# Can be re-run by hand with: docker exec bookademy-db bash /docker-entrypoint-initdb.d/01_create_databases_and_app_user.sh

mysql --user=root --password="$MYSQL_ROOT_PASSWORD" <<SQL
CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS \`$DB_TEST_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS '$DB_APP_USER'@'%' IDENTIFIED BY '$DB_APP_PASSWORD';
ALTER USER '$DB_APP_USER'@'%' IDENTIFIED BY '$DB_APP_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON \`$DB_NAME\`.* TO '$DB_APP_USER'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON \`$DB_TEST_NAME\`.* TO '$DB_APP_USER'@'%';
FLUSH PRIVILEGES;
SQL
