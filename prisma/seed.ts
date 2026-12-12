/**
 * Seed script: realistic demo data for Bhubaneswar
 * Run: npm run db:seed
 */

import { PrismaClient, Category, Severity, Status, Role } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Nivaran AI demo data...')

  // Departments
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: 'MUNICIPAL_DRAINAGE' },
      update: {},
      create: { code: 'MUNICIPAL_DRAINAGE', name: 'Municipal Corporation – Drainage', contactEmail: 'drainage@bbsr.gov.in', contactPhone: '0674-2534001', city: 'Bhubaneswar', state: 'Odisha' },
    }),
    prisma.department.upsert({
      where: { code: 'MUNICIPAL_SANITATION' },
      update: {},
      create: { code: 'MUNICIPAL_SANITATION', name: 'Municipal Corporation – Sanitation', contactEmail: 'sanitation@bbsr.gov.in', city: 'Bhubaneswar', state: 'Odisha' },
    }),
    prisma.department.upsert({
      where: { code: 'PWD_ROADS' },
      update: {},
      create: { code: 'PWD_ROADS', name: 'PWD – Roads & Bridges', contactEmail: 'pwd@odisha.gov.in', city: 'Bhubaneswar', state: 'Odisha' },
    }),
    prisma.department.upsert({
      where: { code: 'MUNICIPAL_ELECTRICITY' },
      update: {},
      create: { code: 'MUNICIPAL_ELECTRICITY', name: 'Municipal Corporation – Electricity', contactEmail: 'electricity@bbsr.gov.in', city: 'Bhubaneswar', state: 'Odisha' },
    }),
    prisma.department.upsert({
      where: { code: 'MUNICIPAL_WATER' },
      update: {},
      create: { code: 'MUNICIPAL_WATER', name: 'Municipal Corporation – Water Supply', contactEmail: 'water@bbsr.gov.in', city: 'Bhubaneswar', state: 'Odisha' },
    }),
  ])

  console.log(`✓ ${departments.length} departments created`)

  // Users (citizens + 1 officer)
  const users = await Promise.all([
    prisma.user.upsert({
      where: { phone: '9999000001' },
      update: {},
      create: { id: 'demo-user-1', name: 'Ramesh Mishra', phone: '9999000001', language: 'or', role: Role.CITIZEN },
    }),
    prisma.user.upsert({
      where: { phone: '9999000002' },
      update: {},
      create: { id: 'demo-user-2', name: 'Sunita Panda', phone: '9999000002', language: 'hi', role: Role.CITIZEN },
    }),
    prisma.user.upsert({
      where: { phone: '9999000003' },
      update: {},
      create: { id: 'demo-user-3', name: 'Ajay Nayak', phone: '9999000003', language: 'en', role: Role.CITIZEN },
    }),
    prisma.user.upsert({
      where: { phone: '9999000010' },
      update: {},
      create: { id: 'demo-officer-1', name: 'Officer Priya Rout', phone: '9999000010', language: 'en', role: Role.OFFICER },
    }),
  ])

  console.log(`✓ ${users.length} users created`)

  // The centrepiece: a drainage incident with 12 community reports
  const drainageIncident = await prisma.incident.create({
    data: {
      id: 'incident-drainage-demo',
      title: 'Severe waterlogging near Unit 4 market, Bhubaneswar',
      category: Category.DRAINAGE,
      status: Status.IN_PROGRESS,
      severity: Severity.CRITICAL,
      lat: 20.2820,
      lng: 85.8420,
      address: 'Unit 4 Market Road, Bhubaneswar, Odisha',
      city: 'Bhubaneswar',
      state: 'Odisha',
      departmentId: departments[0].id,
      reportCount: 12,
      evidencePhotos: [],
    },
  })

  // Add 12 reports from different citizens (demonstrating the clustering)
  const drainageReports = [
    { userId: 'demo-user-1', lang: 'or', original: 'ଏଠାରେ ଜଳ ଭୋଟ ଭରିଯାଇଛି, ନଳ ବନ୍ଦ ଅଛି', translated: 'The drain here is blocked, water is overflowing' },
    { userId: 'demo-user-2', lang: 'hi', original: 'यहाँ नाली बंद है और पूरा रास्ता पानी से भरा है', translated: 'The drain is blocked here and the entire road is flooded' },
    { userId: 'demo-user-3', lang: 'en', original: 'The main drain near Unit 4 market is completely blocked. Water standing for 3 days.', translated: 'The main drain near Unit 4 market is completely blocked. Water standing for 3 days.' },
  ]

  for (const report of drainageReports) {
    await prisma.report.create({
      data: {
        incidentId: drainageIncident.id,
        userId: report.userId,
        description: report.translated,
        language: report.lang,
        originalText: report.original,
        translatedText: report.translated,
      },
    })
  }

  // Status update showing IN_PROGRESS
  await prisma.statusUpdate.create({
    data: {
      incidentId: drainageIncident.id,
      actorId: 'demo-officer-1',
      actorRole: Role.OFFICER,
      fromStatus: Status.OPEN,
      toStatus: Status.IN_PROGRESS,
      note: 'Team dispatched to desilting. Estimated completion: 2 days.',
    },
  })

  // Audit log entries
  await prisma.auditLog.createMany({
    data: [
      { incidentId: drainageIncident.id, action: 'INCIDENT_CREATED', actorId: 'demo-user-1', actorRole: Role.CITIZEN, metadata: { language: 'or' } },
      { incidentId: drainageIncident.id, action: 'REPORT_MERGED', actorId: 'demo-user-2', actorRole: Role.CITIZEN, metadata: { reportCount: 2, distance: 45 } },
      { incidentId: drainageIncident.id, action: 'REPORT_MERGED', actorId: 'demo-user-3', actorRole: Role.CITIZEN, metadata: { reportCount: 3, distance: 120 } },
      { incidentId: drainageIncident.id, action: 'STATUS_UPDATED', actorId: 'demo-officer-1', actorRole: Role.OFFICER, metadata: { from: 'OPEN', to: 'IN_PROGRESS' } },
    ],
  })

  // A resolved + disputed incident (shows the accountability feature)
  const roadIncident = await prisma.incident.create({
    data: {
      title: 'Large potholes on Nayapalli road causing accidents',
      category: Category.ROAD,
      status: Status.DISPUTED,
      severity: Severity.HIGH,
      lat: 20.3050,
      lng: 85.8156,
      address: 'Nayapalli Housing Board Colony, Bhubaneswar',
      city: 'Bhubaneswar',
      state: 'Odisha',
      departmentId: departments[2].id,
      reportCount: 7,
      resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      resolvedById: 'demo-officer-1',
    },
  })

  await prisma.dispute.create({
    data: {
      incidentId: roadIncident.id,
      reportedById: 'demo-user-3',
      reason: 'Only temporary patching was done. Within 2 days the pothole is back. This is a fake closure.',
      status: 'PENDING',
    },
  })

  await prisma.auditLog.createMany({
    data: [
      { incidentId: roadIncident.id, action: 'INCIDENT_CREATED', actorId: 'demo-user-3', actorRole: Role.CITIZEN, metadata: {} },
      { incidentId: roadIncident.id, action: 'STATUS_UPDATED', actorId: 'demo-officer-1', actorRole: Role.OFFICER, metadata: { from: 'IN_PROGRESS', to: 'RESOLVED' } },
      { incidentId: roadIncident.id, action: 'CITIZEN_REJECTED_RESOLUTION', actorId: 'demo-user-3', actorRole: Role.CITIZEN, metadata: { verified: false } },
      { incidentId: roadIncident.id, action: 'DISPUTE_FILED', actorId: 'demo-user-3', actorRole: Role.CITIZEN, metadata: { reason: 'Fake closure — pothole returned in 2 days' } },
    ],
  })

  // A few more open incidents
  await prisma.incident.createMany({
    data: [
      {
        title: 'Garbage not collected for 5 days in Saheed Nagar',
        category: Category.GARBAGE,
        status: Status.OPEN,
        severity: Severity.HIGH,
        lat: 20.2958, lng: 85.8396,
        address: 'Saheed Nagar, Bhubaneswar',
        city: 'Bhubaneswar', state: 'Odisha',
        departmentId: departments[1].id,
        reportCount: 8,
      },
      {
        title: '3 streetlights out near Kalpana Square',
        category: Category.STREETLIGHT,
        status: Status.OPEN,
        severity: Severity.MEDIUM,
        lat: 20.2644, lng: 85.8313,
        address: 'Kalpana Square, Bhubaneswar',
        city: 'Bhubaneswar', state: 'Odisha',
        departmentId: departments[3].id,
        reportCount: 5,
      },
      {
        title: 'No water supply in Patia area for 2 days',
        category: Category.WATER,
        status: Status.IN_PROGRESS,
        severity: Severity.CRITICAL,
        lat: 20.3524, lng: 85.8166,
        address: 'Patia, Bhubaneswar',
        city: 'Bhubaneswar', state: 'Odisha',
        departmentId: departments[4].id,
        reportCount: 19,
      },
    ],
  })

  console.log('✓ Demo incidents and reports created')
  console.log('\n✅ Seeding complete!')
  console.log('\nDemo accounts:')
  console.log('  Citizen: phone 9999000001 (Odia language)')
  console.log('  Officer: phone 9999000010')
  console.log('\nKey demo scenarios:')
  console.log('  - Drainage incident (12 reports, IN_PROGRESS): incident-drainage-demo')
  console.log('  - Road incident (7 reports, DISPUTED — fake closure): check incidents page')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
