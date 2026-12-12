import { damageHitBox } from "./damageHitBox";

export class projectileHitBox extends damageHitBox{
    constructor(scene, origin, direction){
        super(scene, origin, 2000);

        this.speed = 600;
        this.sprite = scene.physics.add.sprite(origin.sprite.x, origin.sprite.y, 'bullet');
        this.sprite.setDisplaySize(12, 12);
        this.sprite.setCollideWorldBounds(false);
        //this.sprite.setTint(0xFFEF00);
        
        this.damage = 20;
        const mod = Math.hypot(direction.x, direction.y);
        //const mod = Math.SQRT2(direction.x + direction.y);

        const dirX = direction.x / mod;
        const dirY = direction.y / mod;
        this.sprite.setVelocity(dirX * this.speed, dirY * this.speed);

        scene.physics.add.collider(this.sprite, scene.terrainLayer, (a, ey) => {
            a.destroy();
        });
        scene.physics.add.overlap(
            this.sprite,
            scene.enemyGroup,
            (b, e) => {
                const enemy = e.getData('enemy');
                enemy.takeDamage(this.damage);
                this.scene.sound.play('MeleeHit');
                this.destroy();
            }
        );
    }
}