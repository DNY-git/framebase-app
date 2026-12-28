import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AssignEquipmentDto } from './assign-equipment.dto';

describe('AssignEquipmentDto', () => {
  const pipe = new ValidationPipe({
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  });
  const validate = (body: AssignEquipmentDto) =>
    pipe.transform(body, { type: 'body', metatype: AssignEquipmentDto });

  it('accepts the date strings submitted by the equipment form', async () => {
    const body = { projectId: 'site', startDate: '2026-01-05', endDate: '2026-02-12' };
    await expect(validate(body)).resolves.toMatchObject(body);
    const open = { projectId: 'site', startDate: '2026-01-05T08:30:00.000Z' };
    await expect(validate(open)).resolves.toMatchObject(open);
  });

  it.each(['startDate', 'endDate'])('rejects an invalid %s', async (field) => {
    await expect(validate({ projectId: 'site', startDate: '2026-01-05', [field]: 'invalid' }))
      .rejects.toBeInstanceOf(BadRequestException);
  });
});
