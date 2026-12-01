import { Router } from 'express';
import { homepageController } from './storefront.controller.js';
export const storefrontRouter = Router();
storefrontRouter.get('/homepage', homepageController);
