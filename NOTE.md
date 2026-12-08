## Librairie à installer dans dans le Backend
```bash
cd backend
npm install express cors dotenv mysql2 bcryptjs jsonwebtoken multer
```
## Format du .env 
> NB: le .env ne doit pas etre envoyer sur git. Mais voici son format et il faut modifier les identifiants.

```properties
PORT=5000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=[USER SQL]
DB_PASSWORD=[MOT DE PASSE SQL]
DB_NAME=e_commerce_db

JWT_SECRET=this_is_our_token
JWT_EXPIRES_IN=24h
```