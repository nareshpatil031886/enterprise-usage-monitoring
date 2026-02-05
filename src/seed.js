const { sequelize, User, UsageEvent } = require('./models');
const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    // Sync database and drop existing tables
    await sequelize.sync({ force: true });
    console.log('Database synced (force: true).');

    // Create Admin User
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      username: 'admin',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('Admin user created:', admin.username);

    // Create Dummy Usage Data
    const features = ['dashboard', 'reports', 'settings', 'profile'];
    const actions = ['view', 'click', 'edit', 'download'];
    const users = ['user_1', 'user_2', 'user_3'];

    const events = [];

    // Generate 50 random events
    for (let i = 0; i < 50; i++) {
        const randomUser = users[Math.floor(Math.random() * users.length)];
        const randomFeature = features[Math.floor(Math.random() * features.length)];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        // Random time in last 7 days
        const randomTime = new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000));

        events.push({
            userId: randomUser,
            feature: randomFeature,
            action: randomAction,
            timestamp: randomTime,
            metadata: { browser: 'Chrome', os: 'Windows' }
        });
    }

    await UsageEvent.bulkCreate(events);
    console.log(`Created ${events.length} usage events.`);

    console.log('Seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
