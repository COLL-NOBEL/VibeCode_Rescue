// demo-target/userManager.js
// Intentionally messy: callback hell / synchronous blocking, no input validation, security smell (storing plain text passwords in memory array)
let users = [];

function registerUser(username, email, password) {
    if (!username || !email) {
        throw new Error("Username and email required");
    }
    // Security vulnerability / code smell: storing password in plain text
    users.push({ username, email, password, active: true });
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
    let user = findUser(username);
    if (user) {
        if (user.password === password /* TODO: use hashed comparison */) {
            return true;
        }
    }
    return false;
}

function getAllUsers() {
    // Exposes passwords! Security vulnerability/smell
    return users;
}

module.exports = { registerUser, findUser, authenticate, getAllUsers };
