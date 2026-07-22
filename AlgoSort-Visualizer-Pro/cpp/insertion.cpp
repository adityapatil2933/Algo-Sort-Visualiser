/**
 * insertion.cpp — Insertion Sort (C++ reference implementation)
 *
 * Reference-only: not used by the web visualizer at runtime. Mirrors the
 * logic driving js/algorithms/insertion.js.
 *
 * Time:  Best O(n) (already sorted)  |  Avg/Worst O(n^2)
 * Space: O(1)
 * Stable: Yes
 *
 * Compile:  g++ -std=c++17 -O2 -o insertion insertion.cpp
 * Run:      ./insertion
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

void insertionSort(vector<int>& arr, long long& comparisons, long long& shifts) {
    comparisons = 0;
    shifts = 0;
    int n = static_cast<int>(arr.size());

    for (int i = 1; i < n; ++i) {
        int key = arr[i];
        int j = i - 1;

        // Shift every element greater than `key` one position to the right.
        while (j >= 0) {
            ++comparisons;
            if (arr[j] > key) {
                arr[j + 1] = arr[j];
                ++shifts;
                --j;
            } else {
                break;
            }
        }
        arr[j + 1] = key;
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 25, 12, 22, 11, 90, 5, 77, 30, 34 };

    cout << "Insertion Sort — before: ";
    printArray(data);

    long long comparisons = 0, shifts = 0;
    auto start = chrono::high_resolution_clock::now();
    insertionSort(data, comparisons, shifts);
    auto end = chrono::high_resolution_clock::now();

    cout << "Insertion Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Shifts: " << shifts
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
