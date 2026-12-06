// Controlador CRUD genérico: cada registro pertenece al usuario que lo creó.
// `fields` es la lista blanca de campos que el cliente puede escribir.
export const makeCrud = (Model, { fields, order = [['createdAt', 'DESC']], label = 'Registro' }) => {
  const pick = (body) =>
    Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f] === '' ? null : body[f]]));

  const findOwn = (req) => Model.findOne({ where: { id: req.params.id, userId: req.userId } });

  const handle = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (error) {
      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeDatabaseError') {
        const field = error.errors?.[0]?.path;
        return res.status(400).json({
          message: field ? `El campo "${field}" tiene un valor no válido o fuera de rango` : 'Datos no válidos',
        });
      }
      res.status(500).json({ message: error.message });
    }
  };

  return {
    list: handle(async (req, res) => {
      res.json(await Model.findAll({ where: { userId: req.userId }, order }));
    }),
    create: handle(async (req, res) => {
      const item = await Model.create({ ...pick(req.body), userId: req.userId });
      res.status(201).json(item);
    }),
    update: handle(async (req, res) => {
      const item = await findOwn(req);
      if (!item) return res.status(404).json({ message: `${label} no encontrado` });
      await item.update(pick(req.body));
      res.json(item);
    }),
    remove: handle(async (req, res) => {
      const item = await findOwn(req);
      if (!item) return res.status(404).json({ message: `${label} no encontrado` });
      await item.destroy();
      res.json({ message: `${label} eliminado` });
    }),
    findOwn,
    handle,
  };
};
