import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // clear in FK-safe order
  await prisma.sessionReview.deleteMany();
  await prisma.referralApplication.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.mentorshipSlot.deleteMany();
  await prisma.message.deleteMany();
  await prisma.jobPost.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 12);

  // Users

  const alex = await prisma.user.create({
    data: {
      id: 'u-alex-student',
      email: 'alex.chen@university.edu',
      passwordHash,
      name: 'Alex',
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      bio: 'Final year CS student passionate about distributed systems and cloud architecture. Currently exploring backend engineering with PostgreSQL, Prisma, and real-time systems.',
      title: 'CS Student',
      company: 'University of Engineering & Technology',
      tags: JSON.stringify(['REACT', 'TYPESCRIPT', 'NODE.JS', 'POSTGRESQL', 'SYSTEM DESIGN']),
    },
  });

  const asif = await prisma.user.create({
    data: {
      id: 'u-asif-mentor',
      email: 'asif.ahmed@google.com',
      passwordHash,
      name: 'Asif Ahmed',
      role: 'ALUMNI',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      bio: 'Staff Software Engineer at Google with 8+ years of experience building distributed systems. Passionate about mentoring the next generation of engineers.',
      title: 'Staff Software Engineer',
      company: 'Google',
      tags: JSON.stringify(['DISTRIBUTED SYSTEMS', 'GOLANG', 'KUBERNETES', 'SYSTEM DESIGN', 'CLOUD ARCHITECTURE']),
    },
  });

  const atikur = await prisma.user.create({
    data: {
      id: 'u-atikur-mentor',
      email: 'atikur.rahman@microsoft.com',
      passwordHash,
      name: 'Atikur Rahman',
      role: 'ALUMNI',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      bio: 'Senior Product Manager at Microsoft. Leading cross-functional teams to build AI-powered enterprise solutions. Love connecting students with industry opportunities.',
      title: 'Senior Product Manager',
      company: 'Microsoft',
      tags: JSON.stringify(['PRODUCT MANAGEMENT', 'AI/ML', 'AGILE', 'STRATEGY', 'LEADERSHIP']),
    },
  });

  const ridoy = await prisma.user.create({
    data: {
      id: 'u-ridoy-mentor',
      email: 'ridoy.khan@mit.edu',
      passwordHash,
      name: 'Dr. Ridoy Khan',
      role: 'ALUMNI',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face',
      bio: 'Associate Professor at MIT specializing in databases and distributed storage. Published 40+ papers on query optimization and consensus protocols.',
      title: 'Associate Professor',
      company: 'MIT',
      tags: JSON.stringify(['DATABASES', 'DISTRIBUTED SYSTEMS', 'RESEARCH', 'POSTGRESQL', 'CONSENSUS PROTOCOLS']),
    },
  });

  const arif = await prisma.user.create({
    data: {
      id: 'u-arif-mentor',
      email: 'arif.chowdhury@amazon.com',
      passwordHash,
      name: 'Arif Chowdhury',
      role: 'ALUMNI',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
      bio: 'Principal Engineer at AWS working on serverless computing and event-driven architectures. Passionate about scalable infrastructure.',
      title: 'Principal Engineer',
      company: 'Amazon Web Services',
      tags: JSON.stringify(['AWS', 'SERVERLESS', 'EVENT-DRIVEN', 'TERRAFORM', 'MICROSERVICES']),
    },
  });

  const admin = await prisma.user.create({
    data: {
      id: 'u-admin-ops',
      email: 'admin@alumniconnect.com',
      passwordHash,
      name: 'Admin Operations',
      role: 'ADMIN',
      avatar: null,
      bio: 'Platform administration account.',
      title: 'Platform Admin',
      company: 'AlumniConnect',
      tags: JSON.stringify(['ADMIN']),
    },
  });

  console.log(`  ✓ Created ${6} users`);

  // Mentorship slots

  const now = Date.now();
  const DAY = 86400000;

  const slots = await Promise.all([
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-1',
        mentorId: asif.id,
        startTime: new Date(now + 2 * DAY),
        endTime: new Date(now + 2 * DAY + 3600000),
        status: 'AVAILABLE',
        topic: 'System Design Interview Prep',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-2',
        mentorId: asif.id,
        startTime: new Date(now + 3 * DAY),
        endTime: new Date(now + 3 * DAY + 3600000),
        status: 'AVAILABLE',
        topic: 'Distributed Systems Deep Dive',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-3',
        mentorId: asif.id,
        startTime: new Date(now + 5 * DAY),
        endTime: new Date(now + 5 * DAY + 5400000),
        status: 'AVAILABLE',
        topic: 'Career Growth & Tech Leadership',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-4',
        mentorId: atikur.id,
        startTime: new Date(now + 4 * DAY),
        endTime: new Date(now + 4 * DAY + 3600000),
        status: 'AVAILABLE',
        topic: 'Product Management Fundamentals',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-5',
        mentorId: ridoy.id,
        startTime: new Date(now + 1 * DAY),
        endTime: new Date(now + 1 * DAY + 3600000),
        status: 'BOOKED',
        topic: 'Database Internals & Query Optimization',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-6',
        mentorId: ridoy.id,
        startTime: new Date(now - 5 * DAY),
        endTime: new Date(now - 5 * DAY + 3600000),
        status: 'BOOKED',
        topic: 'PostgreSQL Advanced Indexing Strategies',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-7',
        mentorId: arif.id,
        startTime: new Date(now + 6 * DAY),
        endTime: new Date(now + 6 * DAY + 3600000),
        status: 'AVAILABLE',
        topic: 'AWS Architecture Review & Best Practices',
      },
    }),
    prisma.mentorshipSlot.create({
      data: {
        id: 'slot-8',
        mentorId: asif.id,
        startTime: new Date(now + 7 * DAY),
        endTime: new Date(now + 7 * DAY + 5400000),
        status: 'AVAILABLE',
        topic: 'Open Source Contribution Workshop',
      },
    }),
  ]);

  console.log(`  ✓ Created ${slots.length} mentorship slots`);

  // Bookings

  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        id: 'booking-1',
        slotId: 'slot-5',
        menteeId: alex.id,
        topic: 'Database Internals & Query Optimization',
        agendaText: 'I want to understand B-tree indexing, query planning in PostgreSQL, and how to optimize complex JOIN queries for high-throughput workloads.',
        status: 'CONFIRMED',
        meetingUrl: 'https://meet.google.com/abc-defg-hij',
      },
    }),
    prisma.booking.create({
      data: {
        id: 'booking-2',
        slotId: 'slot-6',
        menteeId: alex.id,
        topic: 'PostgreSQL Advanced Indexing Strategies',
        agendaText: 'Deep dive into partial indexes, GIN indexes for full-text search, and composite index design patterns for multi-tenant applications.',
        status: 'COMPLETED',
        meetingUrl: 'https://meet.google.com/xyz-uvwx-yz',
      },
    }),
  ]);

  console.log(`  ✓ Created ${bookings.length} bookings`);

  // Reviews

  const reviews = await Promise.all([
    prisma.sessionReview.create({
      data: {
        id: 'review-1',
        bookingId: 'booking-2',
        rating: 5,
        reviewText: 'Dr. Ridoy is an exceptional mentor. His deep knowledge of PostgreSQL internals made complex topics feel approachable. The practical examples were invaluable.',
      },
    }),
  ]);

  console.log(`  ✓ Created ${reviews.length} session reviews`);

  // Messages

  const messages = await Promise.all([
    prisma.message.create({
      data: {
        id: 'msg-1',
        senderId: alex.id,
        receiverId: asif.id,
        content: 'Assalamu Alaikum Asif bhai! I\'m really interested in your System Design session. Could you tell me more about what we\'ll cover?',
        isRead: true,
        createdAt: new Date(now - 2 * DAY),
      },
    }),
    prisma.message.create({
      data: {
        id: 'msg-2',
        senderId: asif.id,
        receiverId: alex.id,
        content: 'Wa Alaikum Assalam Alex! Great to hear from you. We\'ll cover load balancers, database sharding, caching strategies, and message queues. I\'ll tailor it to your experience level.',
        isRead: true,
        createdAt: new Date(now - 2 * DAY + 1800000),
      },
    }),
    prisma.message.create({
      data: {
        id: 'msg-3',
        senderId: alex.id,
        receiverId: asif.id,
        content: 'That sounds perfect! I\'ve been studying CAP theorem and consistency models. Would love to discuss real-world trade-offs at Google scale.',
        isRead: true,
        createdAt: new Date(now - 1 * DAY),
      },
    }),
    prisma.message.create({
      data: {
        id: 'msg-4',
        senderId: alex.id,
        receiverId: ridoy.id,
        content: 'Dr. Khan, thank you for the amazing session on PostgreSQL indexing! Your explanation of partial indexes changed how I think about schema design.',
        isRead: true,
        createdAt: new Date(now - 4 * DAY),
      },
    }),
    prisma.message.create({
      data: {
        id: 'msg-5',
        senderId: ridoy.id,
        receiverId: alex.id,
        content: 'Thank you Alex! You asked great questions. I\'d recommend reading the PostgreSQL internals documentation next. Happy to do a follow-up session on query planning.',
        isRead: false,
        createdAt: new Date(now - 3 * DAY),
      },
    }),
  ]);

  console.log(`  ✓ Created ${messages.length} messages`);

  // Job posts

  const jobs = await Promise.all([
    prisma.jobPost.create({
      data: {
        id: 'job-1',
        posterId: asif.id,
        title: 'Software Engineer - Cloud Infrastructure',
        company: 'Google',
        location: 'Mountain View, CA (Hybrid)',
        description: 'Join Google Cloud\'s infrastructure team to build and scale distributed systems serving billions of requests. Work with cutting-edge technologies including Kubernetes, gRPC, and Spanner.',
        responsibilities: JSON.stringify([
          'Design and implement scalable microservices',
          'Optimize distributed database performance',
          'Contribute to open-source Kubernetes ecosystem',
          'Mentor junior engineers on system design principles',
          'Participate in on-call rotation for production systems',
        ]),
        maxReferrals: 3,
        remainingReferrals: 2,
        deadline: new Date(now + 30 * DAY),
      },
    }),
    prisma.jobPost.create({
      data: {
        id: 'job-2',
        posterId: atikur.id,
        title: 'Associate Consultant - Digital Transformation',
        company: 'McKinsey & Company',
        location: 'New York, NY',
        description: 'Help Fortune 500 companies transform their technology strategy. Work with C-suite executives on digital roadmaps, cloud migration, and data-driven decision making.',
        responsibilities: JSON.stringify([
          'Lead client engagements on technology strategy',
          'Build analytical models for business cases',
          'Present findings to senior leadership',
          'Collaborate with global teams across offices',
        ]),
        maxReferrals: 2,
        remainingReferrals: 2,
        deadline: new Date(now + 21 * DAY),
      },
    }),
    prisma.jobPost.create({
      data: {
        id: 'job-3',
        posterId: arif.id,
        title: 'Product Manager - Serverless Computing',
        company: 'Amazon Web Services',
        location: 'Seattle, WA',
        description: 'Define the future of serverless computing at AWS. Own the product roadmap for Lambda and Step Functions, working with engineering, design, and customers.',
        responsibilities: JSON.stringify([
          'Define product vision and roadmap for serverless services',
          'Gather and prioritize customer requirements',
          'Work with engineering to deliver high-quality features',
          'Analyze market trends and competitive landscape',
          'Present at re:Invent and other AWS events',
        ]),
        maxReferrals: 5,
        remainingReferrals: 5,
        deadline: new Date(now + 45 * DAY),
      },
    }),
  ]);

  console.log(`  ✓ Created ${jobs.length} job posts`);

  // Referral applications

  const referrals = await Promise.all([
    prisma.referralApplication.create({
      data: {
        id: 'ref-1',
        jobId: 'job-1',
        applicantId: alex.id,
        coverNote: 'I am deeply passionate about distributed systems and cloud infrastructure. My academic projects include building a distributed key-value store and a real-time analytics pipeline. I would be honored to join Google Cloud\'s infrastructure team.',
        resumeUrl: 'https://storage.alumniconnect.com/resumes/alex_chen_resume.pdf',
        status: 'PENDING',
      },
    }),
  ]);

  console.log(`  ✓ Created ${referrals.length} referral applications`);

  console.log('\n✅ Database seeded successfully!');
  console.log('\n📋 Demo Accounts (password: password123):');
  console.log('   Student:  alex.chen@university.edu');
  console.log('   Alumni:   asif.ahmed@google.com');
  console.log('   Alumni:   atikur.rahman@microsoft.com');
  console.log('   Alumni:   ridoy.khan@mit.edu');
  console.log('   Alumni:   arif.chowdhury@amazon.com');
  console.log('   Admin:    admin@alumniconnect.com');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
