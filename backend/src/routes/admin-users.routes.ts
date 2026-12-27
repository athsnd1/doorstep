import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.middleware.js";
import {
  listUsers,
  makeAdmin,
  setSuspended,
} from "../services/admin-users.service.js";

const router = Router();
router.use(requireAdmin);

// Express 5 passes rejected promises to the error handler below
router.get("/", async (_req, res) => {
  res.json(await listUsers());
});

router.patch("/:userId/suspension", async (req, res) => {
  res.json(
    await setSuspended(
      req.params.userId as string,
      res.locals.adminId,
      req.body?.suspended
    )
  );
});

router.patch("/:userId/admin", async (req, res) => {
  res.json(await makeAdmin(req.params.userId as string));
});

router.use((err: any, _req: any, res: any, _next: any) => {
  if (!err.status) console.error(err);
  res
    .status(err.status ?? 500)
    .json({ message: err.status ? err.message : "Something went wrong" });
});

export default router;