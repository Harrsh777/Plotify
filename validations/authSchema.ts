import * as yup from "yup";

export const registerSchema = yup
  .object({
    name: yup.string().required("Name is required").min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
    email: yup.string().email("Invalid email format").required("Email is required"),
    phone: yup.string().matches(/^[0-9+\-\s()]*$/, "Invalid phone number format").optional(),
    password: yup.string().required("Password is required").min(6, "Password must be at least 6 characters").max(50, "Password must be less than 50 characters"),
    password_confirmation: yup
      .string()
      .oneOf([yup.ref("password")], "Passwords do not match")
      .required("Please confirm your password"),
  })
  .required();

export type RegisterType = yup.InferType<typeof registerSchema>;

export const loginSchema = yup
  .object({
    email: yup.string().email("Invalid email format").required("Email is required"),
    password: yup.string().required("Password is required"),
  })
  .required();

export type loginType = yup.InferType<typeof loginSchema>;