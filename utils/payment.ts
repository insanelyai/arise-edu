/**
 * Updates user coins after a successful payment
 * @param coinsToAdd Number of coins to add
 * @returns Promise resolving to the updated coin count
 */
export async function updateCoinsAfterPayment(coinsToAdd: number): Promise<number> {
  try {
    const response = await fetch('/api/user/coins', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        coins: coinsToAdd,
        action: 'add'
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to update coins');
    }

    const data = await response.json();
    return data.coins;
  } catch (error) {
    console.error('Error updating coins after payment:', error);
    throw error;
  }
}

/**
 * Fetches the current user's coin balance
 * @returns Promise resolving to the current coin count
 */
export async function getCurrentCoins(): Promise<number> {
  try {
    const response = await fetch('/api/user/coins');
    
    if (!response.ok) {
      throw new Error('Failed to fetch coins');
    }
    
    const data = await response.json();
    return data.coins;
  } catch (error) {
    console.error('Error fetching coins:', error);
    throw error;
  }
} 