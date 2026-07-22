/**
 * heap.cpp — Heap Sort (C++ reference implementation)
 *
 * Reference-only: not used by the web visualizer at runtime. Mirrors the
 * logic driving js/algorithms/heap.js.
 *
 * Time:  Best/Avg/Worst O(n log n)
 * Space: O(1) in-place (O(log n) recursion stack for heapify)
 * Stable: No
 *
 * Compile:  g++ -std=c++17 -O2 -o heap heap.cpp
 * Run:      ./heap
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

static void heapify(vector<int>& arr, int size, int root,
                     long long& comparisons, long long& swaps) {
    int largest = root;
    int left = 2 * root + 1;
    int right = 2 * root + 2;

    if (left < size) {
        ++comparisons;
        if (arr[left] > arr[largest]) largest = left;
    }
    if (right < size) {
        ++comparisons;
        if (arr[right] > arr[largest]) largest = right;
    }

    if (largest != root) {
        swap(arr[root], arr[largest]);
        ++swaps;
        heapify(arr, size, largest, comparisons, swaps);
    }
}

void heapSort(vector<int>& arr, long long& comparisons, long long& swaps) {
    comparisons = 0;
    swaps = 0;
    int n = static_cast<int>(arr.size());

    // Build max-heap: start from the last non-leaf node.
    for (int i = n / 2 - 1; i >= 0; --i) {
        heapify(arr, n, i, comparisons, swaps);
    }

    // Repeatedly move the current max (root) to the end, shrink, re-heapify.
    for (int end = n - 1; end > 0; --end) {
        swap(arr[0], arr[end]);
        ++swaps;
        heapify(arr, end, 0, comparisons, swaps);
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 25, 12, 22, 11, 90, 5, 77, 30, 34 };

    cout << "Heap Sort — before: ";
    printArray(data);

    long long comparisons = 0, swaps = 0;
    auto start = chrono::high_resolution_clock::now();
    heapSort(data, comparisons, swaps);
    auto end = chrono::high_resolution_clock::now();

    cout << "Heap Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Swaps: " << swaps
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
