// demo-target/userManager.js
var users = [];

function registerUser(username, email, password) {
    if (!username || !email) {
        throw new Error("Username and email required");
    }
    users.push({ username, email, password, active: true });
    return true;
}

function findUser(username) {
    for (var i = 0; i < users.length; i++) {
        if (users[i].username == username) {
            return users[i];
        }
    }
    return null;
}

function authenticate(username, password) {
    var user = findUser(username);
    if (user) {
        if (user.password == password) {
            return true;
        }
    }
    return false;
}

function getAllUsers() {
    return users;
}

module.exports = { registerUser, findUser, authenticate, getAllUsers };
