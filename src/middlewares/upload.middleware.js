import multer from "multer";
import ErrClass from "../utils/ErrClass.js";


const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './uploads/avatars');
  },
  filename: function(req, file, cb) {
    const name = `${req.user.userId}-${req.user.username}-avatar.png`;
    cb(null, name);
  }
});

const fileFilter = function(req, file, cb) {
  if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
    return cb(null, true);
  } else {
    req.errorMessage = 'invalid file type, only png & jpg!';
    return cb(null, false);
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const storage2 = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './uploads/products');
  },
  filename: function(req, file, cb) {
    const name = `${Date.now()}-${req.params.id}-${file.fieldname}.png`;
    cb(null, name);
  }
});

const fileFilter2 = function(req, file, cb) {
  let acceptFile = false;

  if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
    acceptFile = true;
  } else {
    acceptFile = false;
  }

  if (acceptFile === false) {
    const message = `field: ${file.fieldname} invalid type: ${file.mimetype} !!!`
    !req.invalidFiles ? req.invalidFiles = [message] : req.invalidFiles.push(message);
  }

  cb(null, acceptFile);
}

export const upload2 = multer({
  storage: storage2,
  fileFilter: fileFilter2,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});