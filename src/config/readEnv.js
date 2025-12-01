import dotenv from "dotenv";

const readEnvVars = () => {
  dotenv.config({ path: './config.env' });
}

export default readEnvVars;