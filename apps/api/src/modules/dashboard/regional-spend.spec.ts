import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { type Connection, type Model, Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NigeriaState, TransactionType } from '@constructtrack/types';
import { Project, ProjectDocument, ProjectSchema } from '../../schemas/project.schema';
import { ProjectRepository } from '../projects/repositories/project.repository';

describe('Regional spending', () => {
  const tenant = new Types.ObjectId();
  const otherTenant = new Types.ObjectId();
  const projectId = new Types.ObjectId();
  let mongo: MongoMemoryServer;
  let connection: Connection;
  let repo: ProjectRepository;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    connection = await mongoose.createConnection(mongo.getUri()).asPromise();
    const projects = connection.model(Project.name, ProjectSchema);
    repo = new ProjectRepository(projects as unknown as Model<ProjectDocument>);
    await projects.collection.insertMany([
      { _id: projectId, tenantId: tenant, code: 'A', region: NigeriaState.LAGOS },
      { tenantId: tenant, code: 'B', region: NigeriaState.LAGOS },
      { tenantId: tenant, code: 'C' },
      { tenantId: otherTenant, code: 'D', region: NigeriaState.LAGOS },
    ]);
    const purchase = { projectId, tenantId: tenant, type: TransactionType.RECEIVE, costCents: 1200 };
    await connection.collection('inventory_transactions').insertMany([
      purchase,
      { ...purchase, costCents: 2350 },
      { ...purchase, tenantId: otherTenant },
      { ...purchase, type: TransactionType.CONSUME },
      { ...purchase, projectId: null },
    ]);
  }, 120000);

  afterAll(async () => {
    await connection?.close();
    await mongo?.stop();
  });

  it('counts projects once, separates missing states and sums only same-tenant material purchases', async () => {
    const result = await repo.regionalSpend(String(tenant), null);
    expect(result).toHaveLength(2);
    expect(result).toContainEqual({ region: 'LAGOS', projectCount: 2, spentCents: 3550 });
    expect(result).toContainEqual({ region: null, projectCount: 1, spentCents: 0 });
  });

  it('limits totals to permitted projects, even for users with no memberships', async () => {
    expect(await repo.regionalSpend(String(tenant), [String(projectId)])).toEqual([
      { region: 'LAGOS', projectCount: 1, spentCents: 3550 },
    ]);
    expect(await repo.regionalSpend(String(tenant), [])).toEqual([]);
  });
});
