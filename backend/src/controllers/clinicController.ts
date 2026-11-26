import { Request, Response, NextFunction } from 'express';
import { clinicSearchSchema } from '../validators/clinicValidators';
import { searchClinics, findClinicById } from '../repositories/clinicRepository';

export async function getClinics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = clinicSearchSchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: 'Invalid query parameters', details: parsed.error.format() });
      return;
    }

    const { clinics, total } = await searchClinics(parsed.data);
    const { page, limit } = parsed.data;

    res.json({
      success: true,
      data: {
        clinics,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getClinicById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { clinicId } = req.params;
    if (!clinicId || !/^[a-f\d]{24}$/i.test(clinicId)) {
      res.status(400).json({ success: false, error: 'Invalid clinic ID' });
      return;
    }

    const clinic = await findClinicById(clinicId);
    if (!clinic) {
      res.status(404).json({ success: false, error: 'Clinic not found' });
      return;
    }

    res.json({ success: true, data: { clinic } });
  } catch (error) {
    next(error);
  }
}
