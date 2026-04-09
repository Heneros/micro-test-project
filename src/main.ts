import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const prefix = config.get<string>("HTTP_PREFIX");
  const port = config.get<string>("HTTP_PORT");

  if (!prefix || !port) {
    console.log(port);
    throw new Error("Missing required configuration: HTTP_PREFIX or HTTP_PORT");
  }
  

  
  app.setGlobalPrefix("api");
  await app.listen(3000);
}
bootstrap();
