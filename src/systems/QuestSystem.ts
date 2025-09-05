export interface Quest {
    id: string;
    description: string;
    completed: boolean;
    reward?: string;
    condition: (context: any) => boolean;
}

export class QuestSystem {
    private quests: Quest[] = [];
    private activeQuestId?: string;

    public addQuest(quest: Quest): void {
        this.quests.push(quest);
    }

    public setActiveQuest(id: string): void {
        this.activeQuestId = id;
    }

    public getActiveQuest(): Quest | undefined {
        return this.quests.find(q => q.id === this.activeQuestId);
    }

    public completeQuest(id: string): void {
        const quest = this.quests.find(q => q.id === id);
        if (quest) {
            quest.completed = true;
        }
    }

    public checkQuests(context: any): void {
        this.quests.forEach(quest => {
            if (!quest.completed && quest.condition(context)) {
                quest.completed = true;
                // Trigger reward logic here
            }
        });
    }

    public getQuestDescriptions(): string[] {
        return this.quests.map(q => `${q.completed ? '[✔]' : '[ ]'} ${q.description}`);
    }
}
