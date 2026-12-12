import { damageHitBox } from "./damageHitBox";

export class meleeHitBox extends damageHitBox{
    constructor(scene, origin, position){
        super(scene, origin, 100);

        this.sprite = scene.physics.add.sprite(position.x, position.y, 'meleeHit');

        this.sprite.body.setSize(64, 64);
        scene.physics.add.existing(this.sprite);

        this.sprite.body.setAllowGravity(false);
        this.sprite.body.setImmovable(true);
        const enemiesHit = [];
        this.damage = 20;

        var sfx = this.scene.sound.add('MeleeHit');
        scene.physics.add.overlap(
            this.sprite,
            scene.enemyGroup,
            (b, e) => {
                const enemy = e.getData('enemy');
                if(!enemiesHit.includes(enemy)){
                    enemiesHit.push(enemy);
                    //if (!sfx.isPlaying) 
                    //sfx.play();
                    enemy.takeDamage(this.damage);
                }
            }
        );
    }
}