// middlewares/requireAdmin.ts
export const requireAdmin = (
  req: Request,
  res: TypedResponse,
  next: NextFunction,
): void => {
  console.log('=== [2] REQUIRE ADMIN START ===');
  console.log('Request URL:', req.originalUrl);
  
  const user = res.locals?.user;

  if (!user) {
    console.log('=== [2] ERROR: No user in res.locals ===');
    res.status(403).json({ 
      success: false,
      message: 'Пользователь не авторизован',
      error: 'NO_USER_IN_RES_LOCALS'
    });
    return;
  }

  console.log('=== [2] User from res.locals ===');
  console.log('ID:', user.id);
  console.log('Username:', user.username);
  console.log('Email:', user.email);
  console.log('Role:', user.role);
  console.log('Role type:', typeof user.role);
  console.log('Is role "admin"?', user.role === 'admin');

  if (user.role !== 'admin') {
    console.log('=== [2] ERROR: Role is not admin ===');
    console.log('Actual role value:', user.role);
    console.log('Role comparison:', {
      actual: user.role,
      expected: 'admin',
      isEqual: user.role === 'admin',
      isStrictEqual: user.role === 'admin'
    });
    
    res.status(403).json({ 
      success: false,
      message: 'Недостаточно прав',
      error: 'ROLE_NOT_ADMIN',
      details: {
        required: 'admin',
        actual: user.role
      }
    });
    return;
  }

  console.log('=== [2] REQUIRE ADMIN END - ACCESS GRANTED ===');
  next();
};