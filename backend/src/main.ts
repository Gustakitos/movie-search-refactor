import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get<ConfigService>(ConfigService);

  const origin_url = configService.get<string>("FRONT_END_URL");

  app.enableCors({
    origin: origin_url,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  });

  const PORT = configService.get<number>("PORT");

  await app.listen(PORT || 3001);
  console.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
