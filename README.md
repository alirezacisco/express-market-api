# EXPRESS-MARKET API

A **modern and fast e-commerce API** built with Node.js, Express.js, MongoDB and ... .
Designed for **managing products, users, orders, payments, and authentication** with high security and scalability.

## FEATURES

- User managment with roles (Admin / Seller / User)
- Email sending system with nodemailer.js
- Full CRUD for products
- Reviews and ratings by users for products
- Shopping cart and order managment
- **Online payment gateway integration**
- **JWT authentication and authorization with access token and refresh token and sessions**
- **Cookies for authentication**
- **Users can logout from current session or terminate all other sessions**
- Users have balance and can buy products with it.
- Users can see order history and cancel any order
- Full user dashboard settings (reset password, change username, change avatar and ...)
- **Upload and manage product images and user avatars**
- packages that contain cash and gem balance and users can buy
- Product filtering, search, and pagination
- Orders filtering, search, and pagination
- Central and strong Error Handler
- Full security against attacks like: nosql injection, hpp, and more
- Rate limiting
- Clean and scalable project structure

## TECHNOLOGIES

- **Node.js** - JavaScript runtime
- **Express.js** - Web Framework
- **MongoDB** - noSQL database
- **Mongoose** - mongoDB odm
- **JWT** - Authentication
- **multer** - uploading files
- **cookie-parser** - parsing cookies
- **nodemailer** - sending emails
- **nanoid** - generating random id
- **morgan** - logging in console
- **dotenv** - reading env vars
- **express-mongo-sanitize** - preventing mongoDB injection
- **express-rate-limit** - rate limiting
- **express-useragent** - saving user browser and os in session
- **bcryptjs** - hashing users password in DB
- **axios** - sending requests
- **nodemon** - running the application
- **zibal payment gateway** - iranian payment gateway

## ENV VARIABLES

- create a .env file and add:

NODE_ENV=development
DB=mongodb connection string
PORT=3000
URL=http://localhost:3000

REFRESH_TOKEN_SECRET=secret
ACCESS_TOKEN_SECRET=secret
REFRESH_TOKEN_EXPIRE=time
ACCESS_TOKEN_EXPIRE=time

VERIFY_TOKEN_SECRET=secret
VERIFY_TOKEN_EXPIRE=time

RESET_TOKEN_SECRET=secret
RESET_TOKEN_EXPIRE=time

UPDATE_TOKEN_SECRET=secret
UPDATE_TOKEN_EXPIRE=time

EMAIL_USER=gmail
EMAIL_PASS=password


## START

### INSTALLATION
```bash
git clone https://github.com/alirezacisco/express-market-api.git
cd express-market-api
npm install
```

### Create .env file

### Run the project
```bash
npm start
```

Your API will be running on http://localhost:3000

## API DOCUMENTATION

go to http://localhost:3000/api-docs
