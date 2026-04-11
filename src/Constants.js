/*
 * 🎮 APP CONSTANTS
 * You can tweak gameplay physics and settings here!
 */
export const APP_CONSTANTS = {
    CAR: {
        // Steering force multiplier. 
        // Higher = turns faster/sharper, Lower = turns wider/heavier
        // Changed from 0.22 to 0.18 as requested.
        STEERING_FORCE_MULTIPLIER: 0.16,

        // Max turn speed (angular velocity limit).
        MAX_TURN_SPEED: 2.2,

        // Drive Force (how fast it accelerates)
        DRIVE_FORCE: 90000,

        // Max Drive Speed (linear velocity limit)
        // Prevents the car from becoming a blurry rocket when holding the gas
        MAX_DRIVE_SPEED: 35,

        // Brake Force
        BRAKE_FORCE: 60000,
    }
}
