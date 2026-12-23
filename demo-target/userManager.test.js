// demo-target/userManager.test.js
const { registerUser, findUser, authenticate, getAllUsers } = require('./userManager');

test('registers and authenticates user', () => {
    registerUser('alice', 'alice@example.com', 'secret123');
    expect(authenticate('alice', 'secret123')).toBe(true);
    expect(authenticate('alice', 'wrong')).toBe(false);
});

test('finds registered user and stores hashed password', () => {
    registerUser('bob', 'bob@example.com', 'pass456');
    const u = findUser('bob');
    expect(u).not.toBeNull();
    expect(u.email).toBe('bob@example.com');
    expect(u.password).not.toBe('pass456');
    expect(u.password).toContain(':');
});
