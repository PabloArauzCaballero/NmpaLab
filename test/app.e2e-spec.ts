import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';

interface ErrorResponse {
  statusCode: number;
  message: string[];
  error: string;
}

describe('Nmap Nest Lab (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health')
      .expect(200);
    expect(response.body.status).toBe('ok');
  });

  it('GET /api/demo/ports', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/demo/ports')
      .expect(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('POST /api/demo/echo accepts a valid DTO', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/demo/echo')
      .send({ message: 'Mensaje válido' })
      .expect(201);
    expect(response.body.received).toBe('Mensaje válido');
  });

  it('POST /api/demo/echo rejects extra properties', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/demo/echo')
      .send({ message: 'Mensaje válido', admin: true })
      .expect(400);
    const body = response.body as ErrorResponse;
    expect(body.statusCode).toBe(400);
  });
});
