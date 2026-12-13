import { Player } from '../entities/Player';
import { meleeHitBox } from '../nonEntities/hitboxes/meleeHitBox';

export class MeleePlayer extends Player {
    constructor(scene, id, x, y, controls, extracontrols){
        super(scene, id, controls)

        //sprite del jugador
        this.sprite = scene.physics.add.sprite(x, y, 'meleePlayer');
        //this.sprite.setDisplaySize(27, 33);
        //tamaño de la hitbox
        this.sprite.body.setSize(32, 32);
        this.sprite.setImmovable(false);
        this.sprite.setImmovable(false);
        this.sprite.setCollideWorldBounds(true);

        // MeleePlayer tiene extracontrols para registrar sus controles adicionales para atacar hacia los lados
        this.key = scene.input.keyboard.addKeys({
            up: controls.up,
            down: controls.down,
            left: controls.left,
            right: controls.right,
            interact: controls.interact,
            healSelf: controls.healSelf,
            healOther: controls.healOther,
            attackUp: extracontrols.attackUp,
            attackDown: extracontrols.attackDown,
            attackLeft: extracontrols.attackLeft,
            attackRight: extracontrols.attackRight
        });

        this.cooldownZero = 250;
        this.cooldown = this.cooldownZero;
    }

    update(delta){
        super.handleState();

        if(this.cooldown > 0){
            this.cooldown -= delta;
        }

        if (this.actionState === 'Idle'){
            super.move();
        }
        if (this.lifeState === 'Alive'){
            this.handleInput(delta);
        }
    }
    handleInput(delta){
        
        if(this.actionState === 'Idle'){
            // Al atacar se le da el angulo (en radianes) al que tiene que atacar
            if(this.key.attackUp.isDown && this.key.attackLeft.isDown){
                this.fire(5*Math.PI/4);
            }
            if(this.key.attackUp.isDown && this.key.attackRight.isDown){
                this.fire(3*Math.PI/4);
            }
            if(this.key.attackDown.isDown && this.key.attackLeft.isDown){
                this.fire(7*Math.PI/4);
            }
            if(this.key.attackDown.isDown && this.key.attackRight.isDown){
                this.fire(Math.PI/4);
            }
            if(this.key.attackUp.isDown){
                this.fire(Math.PI);
            }
            if(this.key.attackDown.isDown){
                this.fire(0);
            }
            if(this.key.attackLeft.isDown){
                this.fire(3*Math.PI/2);
            }
            if(this.key.attackRight.isDown){
                this.fire(Math.PI / 2);
            }

            /*
            // FORMA ANTERIOR DE ATACAR, YA NO SE USA SE PUEDE QUITAR SI ESTA NUEVA ES LA DEFINITIVA
            //al presionar una tecla hara que mire hacia lookX y lookY
            // lookX y lookY empiezan como la misma posicion del jugador
            let lookX = this.sprite.x;
            let lookY = this.sprite.y;
            //si ataca hacia arriba tendra que mirar hacia arriba, para eso lookY se resta 10, ahora lookX es la misma X que el jugador
            // pero look Y esta un poco por arriba, asi que al llamar a lookAt estara mirando a un punto justo encima suya
            if(this.key.attackUp.isDown){
                lookY = this.sprite.y - 30;
            }
            if(this.key.attackDown.isDown){
                lookY = this.sprite.y + 30;
            }
            if(this.key.attackLeft.isDown){
                lookX = this.sprite.x - 30;
            }
            if(this.key.attackRight.isDown){
                lookX = this.sprite.x + 30;
            }
            //se que esto es un poco feo pero es la unica forma que se me ocurre de hacer que fire() pueda apuntar perpendicularmente
            if(this.key.attackUp.isDown || this.key.attackDown.isDown || this.key.attackLeft.isDown || this.key.attackRight.isDown){
                super.lookAt(lookX, lookY);
                this.fire(lookX, lookY);
            }
            //al llamar siempre a lookAt(lookX, lookY) si presiona dos teclas cambiaran ambos lookX y lookY
            // y podra mirar de forma perpendicular
            */
        }
        
        var otherPlayer = this.scene.player1;

        const canCureFriend = ((otherPlayer.health < otherPlayer.wounds * 25) && this.hasItem('medPack'))
        || ((otherPlayer.armour < otherPlayer.maxArmour) && this.hasItem('armourPiece'))
        || (otherPlayer.lifeState === 'Downed');
        if(this.key.healOther.isDown && this.touchingFriend
            && canCureFriend && (this.actionState === 'Idle' || this.actionState === 'HealingOther')){
            this.sprite.setVelocity(0,0);
            this.healFriendProgress -= delta;

            if(this.healFriendProgress < 0){
                super.cureFriend(otherPlayer);
                this.healFriendProgress = 1500;
            }
        } else{
            this.healFriendProgress = 1500;
        }

        //if(this.key.healOther.isDown){
        //   super.takeDamage(1);
        //}
        
        const canCureSelf = ((this.health < this.wounds * 25) && this.hasItem('medPack'))
        || ((this.armour < this.maxArmour) && this.hasItem('armourPiece'));
        if(this.key.healSelf.isDown
            && canCureSelf && (this.actionState === 'Idle' || this.actionState === 'HealingSelf')){
            this.sprite.setVelocity(0,0);
            this.healSelfProgress -= delta;

            if(this.healSelfProgress < 0){
                super.cureSelf();
                this.healSelfProgress = 2500;
            }
        } else{
            this.healSelfProgress = 2500;
        }
        
        if(this.key.interact.isDown && this.interactingObject != null &&
            (this.actionState === 'Idle' || this.actionState === 'Interacting')){
            this.sprite.setVelocity(0,0);
            super.interactWith(this.interactingObject, delta);
        } else{
            this.interactionProgress = 0;
        }
    }

    fire(alpha){
        // Combierte el angulo en un vector de modulo 30 que apunta hacia donde tiene que aparecer el ataque
        // Nota: este vector es respecto el eje de coordenadas, si le quitasemos el this.sprite seria respecto el sprite
        // pero de esta manera la hitbox aparece donde debe
        let dir = {
            x: (Math.sin(alpha)*30 + this.sprite.x),
            y: (Math.cos(alpha)*30 + this.sprite.y)
        };
        if(this.cooldown <= 0){
            super.lookAt(dir.x, dir.y);
            new meleeHitBox(
                this.scene,
                this,
                dir
            );
            this.scene.sound.play('MeleeAttack');
            this.cooldown = this.cooldownZero;
        }
    }
}
