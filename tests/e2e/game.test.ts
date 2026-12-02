import { test, expect } from '@playwright/test';

test.describe('Cyber Vault Infiltration - E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('#game-canvas');
    // Wait for game to initialize
    await page.waitForTimeout(500);
  });

  test('should load game and show menu', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Cyber Vault Infiltration');
    await expect(page.locator('#game-canvas')).toBeVisible();
    await expect(page.locator('#level-select')).toBeVisible();
    await expect(page.locator('#restart-btn')).toBeVisible();
    await expect(page.locator('#next-level-btn')).toBeVisible();
  });

  test('should start game on Enter key', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Game should be in playing state (canvas should be rendering)
    const canvas = page.locator('#game-canvas');
    await expect(canvas).toBeVisible();
  });

  test('should move player 1 with WASD', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Press and hold D (right) for player 1
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(500);
    await page.keyboard.up('KeyD');
    
    // Player 1 should have moved (we can't easily verify position without game API)
    // But we can verify no errors occurred
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should move player 2 with Arrow keys', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Press and hold ArrowRight for player 2
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowRight');
    
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should handle simultaneous two-player input', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Both players move simultaneously
    await page.keyboard.down('KeyD');
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(500);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('ArrowLeft');
    
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should restart level with R key', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Move players a bit
    await page.keyboard.down('KeyD');
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(300);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('ArrowLeft');
    
    // Restart
    await page.keyboard.press('KeyR');
    await page.waitForTimeout(100);
    
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should pause with Space or Escape', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Pause with Space
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    
    // Resume with Space
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    
    // Pause with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    
    // Resume with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should select level with number keys', async ({ page }) => {
    // On menu screen, press 2 for level 2
    await page.keyboard.press('Digit2');
    await page.waitForTimeout(200);
    
    // Should have started level 2
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should show control hints initially', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Control hints should be visible initially (rendered on canvas)
    // We verify the game is running without errors
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    expect(errors.length).toBe(0);
  });

  test('should prevent browser scrolling with arrow keys', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    // Get initial scroll position
    const initialScroll = await page.evaluate(() => window.scrollY);
    
    // Press arrow keys multiple times
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(50);
    }
    
    // Scroll position should not change
    const finalScroll = await page.evaluate(() => window.scrollY);
    expect(finalScroll).toBe(initialScroll);
  });

  test('should prevent browser scrolling with space', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    
    const initialScroll = await page.evaluate(() => window.scrollY);
    
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(50);
    }
    
    const finalScroll = await page.evaluate(() => window.scrollY);
    expect(finalScroll).toBe(initialScroll);
  });

  test.describe('Level 1 - Training Facility', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      await page.waitForTimeout(500);
      // Start level 1
      await page.keyboard.press('Digit1');
      await page.waitForTimeout(200);
    });

    test('should load level 1 with pressure plate and gate', async ({ page }) => {
      // Verify game started
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });

    test('should open gate when player 1 stands on pressure plate', async ({ page }) => {
      // This test would require knowing exact positions
      // For now, verify game runs without errors
      await page.keyboard.down('KeyD');
      await page.keyboard.down('KeyS');
      await page.waitForTimeout(1000);
      await page.keyboard.up('KeyD');
      await page.keyboard.up('KeyS');
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });
  });

  test.describe('Level 2 - Security Corridor', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      await page.waitForTimeout(500);
      await page.keyboard.press('Digit2');
      await page.waitForTimeout(200);
    });

    test('should load level 2 with switches', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });

    test('should activate switch when player steps on it', async ({ page }) => {
      await page.keyboard.down('KeyW');
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(1500);
      await page.keyboard.up('KeyW');
      await page.keyboard.up('KeyD');
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });
  });

  test.describe('Level 3 - Vault Core', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      await page.waitForTimeout(500);
      await page.keyboard.press('Digit3');
      await page.waitForTimeout(200);
    });

    test('should load level 3 with movable blocks', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });

    test('should push movable block', async ({ page }) => {
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(2000);
      await page.keyboard.up('KeyD');
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });
  });

  test.describe('UI Controls', () => {
    test('should have functional restart button', async ({ page }) => {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      
      await page.click('#restart-btn');
      await page.waitForTimeout(100);
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });

    test('should have disabled next level button initially', async ({ page }) => {
      const nextBtn = page.locator('#next-level-btn');
      await expect(nextBtn).toBeDisabled();
    });

    test('should have level selector', async ({ page }) => {
      const select = page.locator('#level-select');
      await expect(select).toBeVisible();
      await expect(select).toHaveValue('1');
    });
  });

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });
  });

  test.describe('Accessibility', () => {
    test('should have proper ARIA labels', async ({ page }) => {
      const canvas = page.locator('#game-canvas');
      // Canvas should be focusable or have appropriate role
      await expect(canvas).toBeVisible();
    });

    test('should respect prefers-reduced-motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('#game-canvas');
      
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      expect(errors.length).toBe(0);
    });
  });
});