import { NextResponse } from "next/server";
import { canAccessDashboard, type Role } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Não autenticado." },
      { status: 401 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    profile.status !== "ativo" ||
    !canAccessDashboard(profile.role as Role)
  ) {
    return NextResponse.json(
      { error: "Você não tem permissão para enviar imagens." },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Imagem inválida." },
      { status: 400 }
    );
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: "A imagem deve ser PNG, JPG ou WEBP." },
      { status: 400 }
    );
  }

  const maxSize = 5 * 1024 * 1024;

  if (file.size > maxSize) {
    return NextResponse.json(
      { error: "Imagem deve ter no máximo 5MB." },
      { status: 400 }
    );
  }

  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-");

  const filePath = `editor-images/${user.id}/${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 400 }
    );
  }

  const { data } = supabase.storage.from("documents").getPublicUrl(filePath);

  return NextResponse.json({
    url: data.publicUrl,
  });
}