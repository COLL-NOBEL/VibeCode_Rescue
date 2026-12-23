// demo-target/userManager.js
const crypto = require('crypto');

const users = [];

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, storedPassword) {
    if (!storedPassword || !storedPassword.includes(':')) {
        return false;
    }
    const [salt, hash] = storedPassword.split(':');
    try {
        const hashBuffer = Buffer.from(hash, 'hex');
        const computedHash = crypto.scryptSync(password, salt, hashBuffer.length);
        if (hashBuffer.length !== computedHash.length) {
            return false;
        }
        return crypto.timingSafeEqual(hashBuffer, computedHash);
    } catch (e) {
        return false;
    }
}

function registerUser(username, email, password) {
    if (!username || !email) {
        throw new Error("Username and email required");
    }
    const hashedPassword = hashPassword(password || '');
    users.push({ username, email, password: hashedPassword, active: true });
    return true;
}

function findUser(username) {
    for (let i = 0; i < users.length; i++) {
        if (users[i].username == username) {
            return users[i];
        }
    }
    return null;
}

function authenticate(username, password) {
    const user = findUser(username);
    if (user && user.password) {
        return verifyPassword(password || '', user.password);
    }
    return false;
}

function getAllUsers() {
    return users;
}

module.exports = { registerUser, findUser, authenticate, getAllUsers };
