import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types.js';
import { SubmitReferralDTO, GetJobsQueryDTO } from '../validators.js';
import {
  NotFoundError,
  ValidationError,
  GoneError,
  UnprocessableError,
  ConflictError,
} from '../errors.js';
import { sanitizeUser, parseJsonArray } from '../utils.js';

export const submitReferralHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { jobId, coverNote, resumeUrl } = req.body as SubmitReferralDTO;
    const applicantId = req.user!.id;

    const result = await prisma.$transaction(async (tx) => {
      const job = await tx.jobPost.findUnique({
        where: { id: jobId },
        include: { poster: true },
      });

      if (!job) {
        throw new NotFoundError('JobPost', jobId);
      }

      if (job.posterId === applicantId) {
        throw new ValidationError('You cannot request a referral for a job you posted.');
      }

      if (new Date(job.deadline) < new Date()) {
        throw new GoneError('The deadline for referral requests on this position has expired.');
      }

      if (job.remainingReferrals <= 0) {
        throw new UnprocessableError('All available referral spots for this position have been claimed.');
      }

      // compound unique check: @@unique([jobId, applicantId])
      const existingApplication = await tx.referralApplication.findUnique({
        where: {
          jobId_applicantId: {
            jobId,
            applicantId,
          },
        },
      });

      if (existingApplication) {
        throw new ConflictError('You have already submitted a referral application for this job posting.');
      }

      const updatedJob = await tx.jobPost.update({
        where: { id: jobId },
        data: {
          remainingReferrals: { decrement: 1 },
        },
        include: { poster: true },
      });

      const application = await tx.referralApplication.create({
        data: {
          jobId: job.id,
          applicantId,
          coverNote,
          resumeUrl,
          status: 'PENDING',
        },
      });

      return {
        application,
        job: updatedJob,
      };
    });

    res.status(201).json({
      success: true,
      message: 'Referral application submitted successfully to the alumni endorser.',
      data: {
        application: result.application,
        job: {
          id: result.job.id,
          title: result.job.title,
          company: result.job.company,
          remainingReferrals: result.job.remainingReferrals,
          maxReferrals: result.job.maxReferrals,
          responsibilities: parseJsonArray(result.job.responsibilities),
          poster: sanitizeUser(result.job.poster),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getJobsHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, company, role, limit = 20, offset = 0 } = (req.query as unknown) as GetJobsQueryDTO;

    const andConditions: any[] = [];

    if (search && search.trim()) {
      const q = search.trim();
      andConditions.push({
        OR: [
          { title: { contains: q } },
          { company: { contains: q } },
          { description: { contains: q } },
        ],
      });
    }

    if (company && company.trim()) {
      andConditions.push({
        company: { contains: company.trim() },
      });
    }

    if (role && role.trim()) {
      andConditions.push({
        title: { contains: role.trim() },
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [total, jobs] = await prisma.$transaction([
      prisma.jobPost.count({ where }),
      prisma.jobPost.findMany({
        where,
        skip: Number(offset),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          poster: true,
          _count: {
            select: { applications: true },
          },
        },
      }),
    ]);

    const formattedJobs = jobs.map((job) => ({
      ...job,
      responsibilities: parseJsonArray(job.responsibilities),
      poster: sanitizeUser(job.poster),
      applicationsCount: job._count.applications,
    }));

    res.status(200).json({
      success: true,
      data: {
        total,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < total,
        jobs: formattedJobs,
      },
    });
  } catch (error) {
    next(error);
  }
};
