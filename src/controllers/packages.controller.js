import ErrClass from "../utils/ErrClass.js";
import catchFunc from "../utils/catchFunc.js";
import PackageService from '../services/packages.service.js';


export const getPackages = catchFunc(async (req, res, next) => {
  const packages = await PackageService.getPackages(req.query);

  res.status(200).json({
    status: 'success',
    data: {
      packages
    }
  });
});

export const getOnePackage = catchFunc(async (req, res, next) => {
  const pkg = await PackageService.getOnePackage(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      pkg
    }
  });
});

export const createPackage = catchFunc(async (req, res, next) => {
  const pkg = await PackageService.createPackage(req.body);

  res.status(201).json({
    status: 'success',
    data: {
      package: pkg
    }
  });
});

export const updatePackage = catchFunc(async (req, res, next) => {
  const pkg = await PackageService.updatePackage(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: {
      package: pkg
    }
  });
});

export const deletePackage = catchFunc(async (req, res, next) => {
  const message = await PackageService.deletePackage(req.params.id);

  res.status(200).json({
    status: 'success',
    message
  });
});

export const buyPackage = catchFunc(async (req, res, next) => {
  if (!req.body.phoneNumber) return next(new ErrClass('please provide your phone number!', 400));
  const trackId = await PackageService.buyPackage(req.params.id, req.body, req.user);

  // redirecting user to payment page
  res.redirect(`https://gateway.zibal.ir/start/${trackId}`);
});