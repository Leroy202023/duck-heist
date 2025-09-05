"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PowerUpType = exports.NPCState = exports.NPCType = void 0;
var NPCType;
(function (NPCType) {
    NPCType["GUARD"] = "GUARD";
    NPCType["CIVILIAN"] = "CIVILIAN";
    NPCType["SECURITY"] = "SECURITY";
})(NPCType || (exports.NPCType = NPCType = {}));
var NPCState;
(function (NPCState) {
    NPCState["IDLE"] = "IDLE";
    NPCState["PATROLLING"] = "PATROLLING";
    NPCState["PURSUING"] = "PURSUING";
    NPCState["INVESTIGATING"] = "INVESTIGATING";
})(NPCState || (exports.NPCState = NPCState = {}));
var PowerUpType;
(function (PowerUpType) {
    PowerUpType["SPEED_BOOST"] = "SPEED_BOOST";
    PowerUpType["STEALTH"] = "STEALTH";
    PowerUpType["MAGNET"] = "MAGNET";
    PowerUpType["SHIELD"] = "SHIELD";
    PowerUpType["DOUBLE_SCORE"] = "DOUBLE_SCORE";
})(PowerUpType || (exports.PowerUpType = PowerUpType = {}));
