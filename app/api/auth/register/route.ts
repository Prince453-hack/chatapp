import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/src/db/init";
import { admins } from "@/src/db/schema";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin user
    const result = await db.insert(admins).values({
      username,
      password: hashedPassword,
    });

    const newAdmin = {
      id: result[0].insertId,
      username,
    };

    return NextResponse.json(
      {
        message: "Admin user created successfully",
        admin: {
          id: newAdmin.id,
          username: newAdmin.username,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);

    // Handle duplicate username
    if (error.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
