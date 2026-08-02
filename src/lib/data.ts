import jobsFile from "../../data/jobs.json";
import manualFile from "../../data/manual-jobs.json";
import analysisFile from "../../data/analysis.json";
import type { AnalysisFile, Job, JobsFile } from "./types";

export const analysis = analysisFile as unknown as AnalysisFile;

const jobs = [
  ...(jobsFile as unknown as JobsFile).jobs,
  ...(manualFile as unknown as JobsFile).jobs,
];

export const allJobs: Job[] = jobs;

export const analysisByJobId = new Map(
  analysis.perJob.map((a) => [a.jobId, a]),
);
