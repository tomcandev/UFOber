/*
 * 🎮 APP CONSTANTS
 * You can tweak gameplay physics and settings here!
 */
export const APP_CONSTANTS = {
    CAR: {
        // Steering force multiplier. 
        // Higher = turns faster/sharper, Lower = turns wider/heavier
        // Changed from 0.22 to 0.18 as requested.
        STEERING_FORCE_MULTIPLIER: 0.18,

        // Max turn speed (angular velocity limit).
        // Prevents the car from spinning out of control when holding the turn key.
        // Higher = can spin faster, Lower = limits spinning speed
        MAX_TURN_SPEED: 2.5,

        // You can add more physics constants here later if needed:
        // DRIVE_FORCE: 110000,
        // BRAKE_FORCE: 60000,
    }
}
