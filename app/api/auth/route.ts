// POST /api/auth - Authenticate user by 4-digit password

import { NextRequest, NextResponse } from "next/server";
import { findUserByPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = body;

    // Validate password format
    if (!password) {
      return NextResponse.json(
        { ok: false, message: "请输入密码" },
        { status: 400 }
      );
    }

    if (!/^\d{4}$/.test(password)) {
      return NextResponse.json(
        { ok: false, message: "密码必须是四位数字" },
        { status: 400 }
      );
    }

    // Find user by password
    const user = findUserByPassword(password);

    if (!user) {
      return NextResponse.json(
        { ok: false, message: "没有找到对应的家庭成员，请确认密码是否输入正确。" },
        { status: 401 }
      );
    }

    // Return user info (without password)
    return NextResponse.json({
      ok: true,
      userId: user.userId,
      displayName: user.displayName,
    });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      { ok: false, message: "登录失败，请稍后重试" },
      { status: 500 }
    );
  }
}
