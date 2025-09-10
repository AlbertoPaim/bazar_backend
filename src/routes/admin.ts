import { Router } from "express";
import { createUser } from "../controllers/users/createUser";
import { login } from "../controllers/users/login";
import { authentication } from "../middlewares/authentication";
import { getUsers } from "../controllers/users/getUsers";
import { createItem } from "../controllers/Itens/createItens";
import multer from 'multer';

const router = Router()

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/login', login);
router.post('/createUser', createUser);
router.post('/createItem', upload.single("image"), createItem);

router.use(authentication)


router.use('/getUsers', getUsers)

export default router;