import { Entity } from '../entities/Entity';
import { Player } from '../entities/Player';
import Phaser from 'phaser';

export class CollisionManager {
    private scene: Phaser.Scene;
    private collisionGroups: Map<string, Phaser.Physics.Arcade.Group>;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.collisionGroups = new Map();
    }

    public getGroup(key: string): Phaser.Physics.Arcade.Group {
        let group = this.collisionGroups.get(key);
        if (!group) {
            group = this.createGroup(key);
        }
        return group!;
    }


    public createGroup(key: string): Phaser.Physics.Arcade.Group {
        const group = this.scene.physics.add.group();
        this.collisionGroups.set(key, group);
        return group;
    }

    public addToGroup(key: string, entity: Entity): void {
        let group = this.collisionGroups.get(key);
        if (!group) {
            group = this.createGroup(key);
        }
        group.add(entity);
    }

    public setupCollisions(player: Player): void {
        // Set up collisions between player and obstacles
        const obstacles = this.collisionGroups.get('obstacles');
        if (obstacles) {
            this.scene.physics.add.collider(player, obstacles);
        }

        // Set up collisions between player and collectibles
        const collectibles = this.collisionGroups.get('collectibles');
        if (collectibles) {
            this.scene.physics.add.overlap(
                player,
                collectibles,
                this.handleCollectibleCollision
            );
        }

        // Set up collisions between player and enemies
        const enemies = this.collisionGroups.get('enemies');
        if (enemies) {
            this.scene.physics.add.overlap(
                player,
                enemies,
                this.handleEnemyCollision
            );
        }
    }

    private handleCollectibleCollision = (
        player: any,
        collectible: any
    ): void => {
        // Handle collectible pickup
        collectible.destroy();
        // Add score, trigger effects, etc.
    }

    private handleEnemyCollision = (
        player: any,
        enemy: any
    ): void => {
        // Handle enemy collision
        if (player instanceof Player) {
            player.takeDamage(10);
        }
    }

    public update(): void {
        // Add any per-frame collision updates here
    }

    public debug(graphics: Phaser.GameObjects.Graphics): void {
        graphics.clear();

        // Draw collision shapes for each group
        this.collisionGroups.forEach((group) => {
            group.children.iterate((entity: any) => {
                const body = entity.body as Phaser.Physics.Arcade.Body;
                if (body) {
                    graphics.lineStyle(1, 0x00ff00);
                    graphics.strokeRect(
                        body.x,
                        body.y,
                        body.width,
                        body.height
                    );
                }
                return false;
            });
        });
    }
}
