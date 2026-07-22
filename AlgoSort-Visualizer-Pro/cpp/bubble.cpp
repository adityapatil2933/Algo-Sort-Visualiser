/**
 * bubble.cpp — Bubble Sort (C++ reference implementation)
 *
 * Reference-only: this file is NOT used by the web visualizer at runtime.
 * It exists as a clean, standalone DSA reference / resume artifact showing
 * the same algorithm the JavaScript engine (js/algorithms/bubble.js) drives
 * visually.
 *
 * Time:  Best O(n) (already sorted, early-exit)  |  Avg/Worst O(n^2)
 * Space: O(1)
 * Stable: Yes
 *
 * Compile:  g++ -std=c++17 -O2 -o bubble bubble.cpp
 * Run:      ./bubble
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

/**
 * Sorts `arr` in ascending order using bubble sort.
 * Returns the number of comparisons and swaps performed via out-params.
 */
void bubbleSort(vector<int>& arr, long long& comparisons, long long& swaps) {
    comparisons = 0;
    swaps = 0;
    int n = static_cast<int>(arr.size());

    for (int i = 0; i < n - 1; ++i) {
        bool swappedThisPass = false;

        for (int j = 0; j < n - i - 1; ++j) {
            ++comparisons;
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                ++swaps;
                swappedThisPass = true;
            }
        }

        // Best-case optimization: if a full pass makes no swaps, the array
        // is already sorted and we can stop early.
        if (!swappedThisPass) break;
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 34, 25, 12, 22, 11, 90, 5, 77, 30 };

    cout << "Bubble Sort — before: ";
    printArray(data);

    long long comparisons = 0, swaps = 0;
    auto start = chrono::high_resolution_clock::now();
    bubbleSort(data, comparisons, swaps);
    auto end = chrono::high_resolution_clock::now();

    cout << "Bubble Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Swaps: " << swaps
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
