import { DemoService } from './demo.service';

describe('DemoService', () => {
  let service: DemoService;

  beforeEach(() => {
    service = new DemoService();
  });

  it('returns the common web ports', () => {
    const ports = service.getPorts();
    expect(ports.some((entry) => entry.port === 443)).toBe(true);
    expect(ports.some((entry) => entry.port === 5432)).toBe(true);
  });

  it('echoes a validated message', () => {
    const result = service.echo({ message: 'Hola laboratorio' });
    expect(result.received).toBe('Hola laboratorio');
  });
});
