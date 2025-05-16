const Router = require('express')
const {login,register, refresh} = require('../Controller/authController')
const routes = Router();

routes.post('/auth/login',login)
routes.post('/auth/super-admin/login',superAdminLogin)
routes.post('/auth/register',register)
routes.post('/auth/refresh',refresh)


