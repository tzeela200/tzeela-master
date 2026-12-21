export type HomeTask = {
  id: string;
  title: string;
  status: string;
  nicheId: string | null;
  nicheName: string;
  updatedAt: string;
};

export type HomeArea = { id: string; name: string; openTasks: number };
