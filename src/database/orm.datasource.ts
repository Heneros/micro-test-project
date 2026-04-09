import "reflect-metadata";
import { DataSource } from "typeorm";
import { UserEntity } from "../user/entities/user.entity";

const AppDataSource = new DataSource({
  type: "postgres",
  host: "localhost",
  port: 5432,
  username: "postgres",
  password: "password",
  database: "postgres",
  entities: [UserEntity],
  logging: true,
  migrations: ["src/database/migrations/*.ts"],
  //  entities: ["src/**/*.entity{.ts,.js}"],

  synchronize: false,
});
export default AppDataSource;
// export default AppDataSource;npx typeorm-ts-node-commonjs migration:generate -d src/database/orm.datasource.ts src/database/migrations/AddTest
