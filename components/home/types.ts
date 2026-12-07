export type HomeTask = {
  id: string;
  title: string;
  status: string;
  nicheId: string | null;
  nicheName: string;
  updatedAt: string;
};

export type HomeArea = { id: string; name: string; openTasks: number };

export type HomeEvent = { id: string; title: string; nicheName: string; createdAt: string; actor: string };

export type HomeOutput = { id: string; summary: string; agentName: string; createdAt: string };
