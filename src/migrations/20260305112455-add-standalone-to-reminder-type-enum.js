'use strict';
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query(
      `ALTER TYPE "enum_reminders_reminder_type" ADD VALUE 'standalone';`
    );
  },
  down: async (queryInterface) => {
    // PostgreSQL doesn't support removing enum values directly
    // so down migration is not possible without recreating the type
    console.log('Cannot remove enum value in PostgreSQL without recreating the type');
  }
};