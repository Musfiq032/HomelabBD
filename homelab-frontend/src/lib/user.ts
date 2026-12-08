import { cookies, type UnsafeUnwrappedCookies } from "next/headers";
import { jwtDecode, JwtPayload } from "jwt-decode";

interface IUser extends JwtPayload {
  _id: string;
  name: string;
  role: string;
  department: any;
  email: string;
  permission: string[];
  status: "active" | "deactive";
}

export async function isUserExist() {
  if (!(await cookies() as unknown as UnsafeUnwrappedCookies).has("accessToken")) {
    return false;
  } else {
    return true;
  }
}

export async function getUserServer(): Promise<any> {
  if ((await cookies() as unknown as UnsafeUnwrappedCookies).get("accessToken")) {
    const token = (await cookies() as unknown as UnsafeUnwrappedCookies).get("accessToken");

    if (token?.value) {
      try {
        const user: IUser = jwtDecode(token?.value);
        return user;
      } catch (error) {
        return null;
      }
    }
  }

  return null; // Make sure to have a default return statement for all cases
}
